from abc import ABC, abstractmethod

class ModelAdaptor(ABC):
    """Abstract base class for LLM adaptors.

    All adaptors accept messages in the standard OpenAI format:
        [{"role": "system"|"user"|"assistant", "content": "..."}]

    and return the model's reply as a plain string.
    """

    @abstractmethod
    def generate(self, messages: list[dict]) -> str:
        raise NotImplementedError


class OpenAIAdaptor(ModelAdaptor):
    """Adaptor for OpenAI chat-completion models (e.g. gpt-4o, gpt-4-turbo)."""

    def __init__(self, model: str = "gpt-4o", api_key: str | None = None):
        import openai

        self.model = model
        self.client = openai.OpenAI(api_key=api_key)

    def generate(self, messages: list[dict]) -> str:
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
        )
        return response.choices[0].message.content


class ClaudeAdaptor(ModelAdaptor):
    """Adaptor for Anthropic Claude models (e.g. claude-3-5-sonnet-20241022)."""

    def __init__(
        self,
        model: str = "claude-3-5-sonnet-20241022",
        api_key: str | None = None,
        max_tokens: int = 8096,
    ):
        

        self.model = model
        self.max_tokens = max_tokens
        self.client = anthropic.Anthropic(api_key=api_key)

    def generate(self, messages: list[dict]) -> str:
        # Claude separates the system prompt from the conversation turns.
        system_parts = [m["content"] for m in messages if m["role"] == "system"]
        conversation = [m for m in messages if m["role"] != "system"]

        kwargs: dict = dict(
            model=self.model,
            max_tokens=self.max_tokens,
            messages=conversation,
        )
        if system_parts:
            kwargs["system"] = "\n".join(system_parts)

        response = self.client.messages.create(**kwargs)
        return response.content[0].text
