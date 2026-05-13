from django.db import models, transaction
from django.core.exceptions import ValidationError
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.conf import settings


# ----------------------
# CUSTOM USER MANAGER
# ----------------------
class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        return self.create_user(email, password, **extra_fields)


# ----------------------
# CUSTOM USER (EMAIL LOGIN)
# ----------------------
class User(AbstractUser):
    username = None  # remove username
    email = models.EmailField(unique=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.email


# ----------------------
# STUDENT
# ----------------------
class Student(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)

    # NEW FIELD
    profile_picture = models.ImageField(
        upload_to='profile_pictures/',
        null=True,
        blank=True
    )

    enrolled_date = models.DateField(auto_now_add=True)
    max_units = models.IntegerField(default=21)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def total_units(self):
        enrollments = self.enrollments.filter(status='ENROLLED')
        return sum(
            e.section.subject.units
            for e in enrollments
            if e.section and e.section.subject
        )


# ----------------------
# SUBJECT
# ----------------------
class Subject(models.Model):
    subject_code = models.CharField(max_length=20, unique=True)
    subject_name = models.CharField(max_length=100)
    units = models.IntegerField()

    def __str__(self):
        return f"{self.subject_code} - {self.subject_name}"


# ----------------------
# SECTION
# ----------------------
class Section(models.Model):
    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        related_name='sections'
    )
    section_name = models.CharField(max_length=50)
    max_capacity = models.IntegerField()
    current_count = models.IntegerField(default=0)

    class Meta:
        unique_together = ('subject', 'section_name')

    def __str__(self):
        return f"{self.subject.subject_code} - {self.section_name}"

    def has_slot(self):
        return self.current_count < self.max_capacity


# ----------------------
# ENROLLMENT
# ----------------------
class Enrollment(models.Model):
    STATUS_CHOICES = [
        ('ENROLLED', 'Enrolled'),
        ('DROPPED', 'Dropped'),
        ('WAITLISTED', 'Waitlisted'),
    ]

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name='enrollments'
    )

    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    section = models.ForeignKey(
        Section,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    enrollment_date = models.DateField(auto_now_add=True)

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='ENROLLED'
    )

    class Meta:
        unique_together = ('student', 'subject')

    def clean(self):
        existing = Enrollment.objects.filter(
            student=self.student,
            subject=self.subject
        ).exclude(pk=self.pk)

        if existing.exists() and existing.first().status != "DROPPED":
            raise ValidationError(
                "Student is already enrolled in this subject."
            )

        if self.status == 'ENROLLED' and self.subject:
            if (
                self.student.total_units + self.subject.units
                > self.student.max_units
            ):
                raise ValidationError(
                    f"Cannot exceed {self.student.max_units} total units."
                )

    def assign_section(self):
        sections = Section.objects.filter(
            subject=self.subject
        ).order_by('current_count')

        for sec in sections:
            if sec.has_slot():
                return sec

        return None

    def save(self, *args, **kwargs):
        is_new = self.pk is None

        with transaction.atomic():

            if is_new and self.status == "ENROLLED" and self.subject:

                section = self.assign_section()

                if section:
                    section = Section.objects.select_for_update().get(
                        pk=section.pk
                    )

                    if section.has_slot():
                        self.section = section
                        section.current_count += 1
                        section.save()

                    else:
                        self.status = "WAITLISTED"
                        self.section = None

                else:
                    self.status = "WAITLISTED"
                    self.section = None

            self.full_clean()
            super().save(*args, **kwargs)