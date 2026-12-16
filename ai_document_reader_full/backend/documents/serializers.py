from rest_framework import serializers
from .models import Document

class DocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()
    class Meta:
        model = Document
        fields = [
            "id", "original_filename", "file_type", "file_url",
            "extracted_text", "corrected_text", "corrections",
            "explanation", "status", "error_message", "created_at", "updated_at"
        ]
        read_only_fields = fields

    def get_file_url(self, obj):
        request = self.context.get("request")
        if not obj.file:
            return None
        url = obj.file.url
        return request.build_absolute_uri(url) if request else url
