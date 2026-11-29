import os
import json
import logging
from pathlib import Path
from typing import Optional, Type, Any, Dict
from pydantic import BaseModel
from backend.app.config import settings

logger = logging.getLogger(__name__)

class GeminiClient:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        self._client = None
        self._init_client()

    def _init_client(self):
        if self.api_key and self.api_key.strip() and self.api_key != "your_gemini_api_key_here":
            try:
                from google import genai
                self._client = genai.Client(api_key=self.api_key)
                logger.info(f"Initialized Google GenAI client with model: {self.model_name}")
            except Exception as e:
                logger.warning(f"Could not initialize google-genai client: {e}. Falling back to offline parser mode.")
                self._client = None
        else:
            logger.info("No GEMINI_API_KEY provided in environment. Running in offline/rule-based parser mode.")
            self._client = None

    def is_configured(self) -> bool:
        return self._client is not None

    def generate_structured(
        self,
        prompt: str,
        response_schema: Type[BaseModel],
        pdf_path: Optional[Path] = None,
        text_context: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Calls Gemini with structured schema output.
        Returns dict matching response_schema if successful, or None on failure.
        """
        if not self._client:
            return None

        try:
            from google.genai import types

            contents = []

            # If PDF is supplied and exists, upload/read as inline part if supported,
            # or include the extracted text context directly in contents
            if pdf_path and pdf_path.exists():
                try:
                    # In google-genai, file upload or inline bytes can be passed
                    with open(pdf_path, "rb") as f:
                        pdf_bytes = f.read()
                    contents.append(
                        types.Part.from_bytes(
                            data=pdf_bytes,
                            mime_type="application/pdf"
                        )
                    )
                except Exception as ex:
                    logger.warning(f"Could not attach PDF bytes directly: {ex}. Using text context instead.")
                    if text_context:
                        contents.append(f"Document Text Content:\n{text_context}")
            elif text_context:
                contents.append(f"Document Text Content:\n{text_context}")

            contents.append(prompt)

            config = types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=response_schema,
                temperature=0.1
            )

            response = self._client.models.generate_content(
                model=self.model_name,
                contents=contents,
                config=config
            )

            if response and response.text:
                return json.loads(response.text)
        except Exception as e:
            logger.error(f"Gemini API generation error: {e}")
            return None

        return None

# Singleton instance
gemini_client = GeminiClient()
