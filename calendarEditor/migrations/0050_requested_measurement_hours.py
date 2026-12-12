# Adds the hours part of the requested measurement time (days + hours).
#
# NOT NULL IntegerField with a default - use RunSQL + state_operations,
# matching the established safe pattern from 0047/0048/0049 for Turso.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("calendarEditor", "0049_appeal_shame_reminders_and_click_tracking"),
    ]

    operations = [
        migrations.RunSQL(
            sql='ALTER TABLE "calendarEditor_queueentry" ADD COLUMN "requested_measurement_hours" integer NOT NULL DEFAULT 0;',
            reverse_sql='ALTER TABLE "calendarEditor_queueentry" DROP COLUMN "requested_measurement_hours";',
            state_operations=[
                migrations.AddField(
                    model_name="queueentry",
                    name="requested_measurement_hours",
                    field=models.IntegerField(
                        default=0,
                        help_text="Requested time on machine for measurements (hours part, 0-23)",
                    ),
                ),
            ],
        ),
        migrations.RunSQL(
            sql='ALTER TABLE "calendarEditor_queuepreset" ADD COLUMN "requested_measurement_hours" integer NOT NULL DEFAULT 0;',
            reverse_sql='ALTER TABLE "calendarEditor_queuepreset" DROP COLUMN "requested_measurement_hours";',
            state_operations=[
                migrations.AddField(
                    model_name="queuepreset",
                    name="requested_measurement_hours",
                    field=models.IntegerField(
                        default=0,
                        help_text="Requested time on machine for measurements (hours part, 0-23)",
                    ),
                ),
            ],
        ),
        # help_text-only changes, no schema impact
        migrations.AlterField(
            model_name="queueentry",
            name="requested_measurement_days",
            field=models.IntegerField(
                default=2,
                help_text="Requested time on machine for measurements (days part, 0-7)",
            ),
        ),
        migrations.AlterField(
            model_name="queuepreset",
            name="requested_measurement_days",
            field=models.IntegerField(
                default=2,
                help_text="Requested time on machine for measurements (days part, 0-7)",
            ),
        ),
    ]
