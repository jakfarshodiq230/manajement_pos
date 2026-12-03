<?php

namespace App\Http\Requests\Post;

use App\Models\Post;
use Illuminate\Auth\Access\Response;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

class UpdatePostRequest extends FormRequest
{
    public function authorize(): Response|bool
    {
        $post = $this->route('post');

        if (! $post instanceof Post) {
            return false;
        }

        return Gate::forUser($this->user())->inspect('update', $post);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ];
    }
}
