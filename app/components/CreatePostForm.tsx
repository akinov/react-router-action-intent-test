import { Form, useNavigation } from "react-router";
import { POST_INTENTS } from "../lib/post-intents";

type CreatePostFormProps = {
  actionError?: string;
};

export function CreatePostForm({ actionError }: CreatePostFormProps) {
  const navigation = useNavigation();
  const isCreating =
    navigation.state === "submitting" &&
    navigation.formData?.get("intent") === POST_INTENTS.create;

  return (
    <section className="mb-8 rounded-lg border border-gray-200 bg-white p-4 text-gray-900 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">New Post</h2>

      {actionError ? (
        <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      ) : null}

      <Form method="post" className="space-y-4">
        <input type="hidden" name="intent" value={POST_INTENTS.create} />
        <div>
          <label
            htmlFor="create-title"
            className="mb-1 block text-sm font-medium text-gray-900"
          >
            Title
          </label>
          <input
            id="create-title"
            name="title"
            required
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400"
            placeholder="Post title"
          />
        </div>
        <div>
          <label
            htmlFor="create-body"
            className="mb-1 block text-sm font-medium text-gray-900"
          >
            Body
          </label>
          <textarea
            id="create-body"
            name="body"
            required
            rows={4}
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400"
            placeholder="Post body"
          />
        </div>
        <button
          type="submit"
          disabled={isCreating}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isCreating ? "Creating..." : "Create post"}
        </button>
      </Form>
    </section>
  );
}
