<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Post\StorePostRequest;
use App\Http\Requests\Post\UpdatePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class PostController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $requestedPerPage = (int) $request->query('per_page', 10);
        $perPage = in_array($requestedPerPage, [5, 10], true) ? $requestedPerPage : 10;

        $posts = Post::query()
            ->with('user')
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        return PostResource::collection($posts);
    }

    public function show(Post $post): JsonResponse
    {
        $post->load('user');

        return response()->json([
            'data' => new PostResource($post),
        ], 200);
    }

    public function store(StorePostRequest $request): JsonResponse
    {
        $post = $request->user()->posts()->create($request->validated());
        $post->load('user');

        return response()->json([
            'message' => 'Post created successfully.',
            'data' => new PostResource($post),
        ], 201);
    }

    public function update(UpdatePostRequest $request, Post $post): JsonResponse
    {
        $post->update($request->validated());
        $post->load('user');

        return response()->json([
            'message' => 'Post updated successfully.',
            'data' => new PostResource($post),
        ], 200);
    }

    public function destroy(Post $post): JsonResponse
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->json([
            'message' => 'Post deleted successfully.',
        ], 200);
    }
}
