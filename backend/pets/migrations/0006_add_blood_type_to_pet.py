# Generated manually to add blood_type field

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('pets', '0005_auto_20251111_1722'),
    ]

    operations = [
        migrations.AddField(
            model_name='pet',
            name='blood_type',
            field=models.CharField(blank=True, max_length=10, null=True, verbose_name='Tipo de sangre'),
        ),
    ]

