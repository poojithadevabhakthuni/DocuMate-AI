from django.db import migrations, models

class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Document",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("file", models.FileField(upload_to="uploads/")),
                ("original_filename", models.CharField(max_length=255)),
                ("file_type", models.CharField(max_length=20)),
                ("extracted_text", models.TextField(blank=True, default="")),
                ("corrected_text", models.TextField(blank=True, default="")),
                ("explanation", models.JSONField(blank=True, null=True)),
                ("corrections", models.JSONField(blank=True, null=True)),
                ("status", models.CharField(choices=[("uploaded", "Uploaded"), ("processing", "Processing"), ("completed", "Completed"), ("failed", "Failed")], default="uploaded", max_length=20)),
                ("error_message", models.TextField(blank=True, default="")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
        )
    ]
