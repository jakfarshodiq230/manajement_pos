<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PostApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_post_endpoints_require_authentication(): void
    {
        $post = Post::factory()->create();

        $this->getJson('/api/posts')->assertStatus(401);
        $this->getJson("/api/posts/{$post->id}")->assertStatus(401);
        $this->postJson('/api/posts', ['title' => 'T', 'content' => 'C'])->assertStatus(401);
        $this->putJson("/api/posts/{$post->id}", ['title' => 'T', 'content' => 'C'])->assertStatus(401);
        $this->deleteJson("/api/posts/{$post->id}")->assertStatus(401);
    }

    public function test_index_returns_server_side_paginated_posts(): void
    {
        $user = User::factory()->create();
        Post::factory()->count(15)->for($user)->create();
        Sanctum::actingAs($user);

        // Default 10 per page
        $this->getJson('/api/posts')
            ->assertStatus(200)
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('meta.total', 15)
            ->assertJsonPath('meta.last_page', 2);

        // 5 per page on page 2
        $this->getJson('/api/posts?per_page=5&page=2')
            ->assertStatus(200)
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta.per_page', 5)
            ->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.last_page', 3);
    }

    public function test_show_returns_post_detail_and_404_when_missing(): void
    {
        $user = User::factory()->create();
        $post = Post::factory()->for($user)->create(['title' => 'Hello World']);
        Sanctum::actingAs($user);

        $this->getJson("/api/posts/{$post->id}")
            ->assertStatus(200)
            ->assertJsonPath('data.title', 'Hello World')
            ->assertJsonPath('data.author.id', $user->id);

        $this->getJson('/api/posts/999999')
            ->assertStatus(404)
            ->assertJson(['message' => 'Resource not found.']);
    }

    public function test_user_can_create_post_and_validation_returns_422(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/posts', [
            'title' => '',
            'content' => '',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'content']);

        $this->postJson('/api/posts', [
            'title' => 'My New Post',
            'content' => 'Some interesting post body.',
        ])->assertStatus(201)
            ->assertJsonPath('data.title', 'My New Post')
            ->assertJsonPath('data.user_id', $user->id);

        $this->assertDatabaseHas('posts', [
            'title' => 'My New Post',
            'user_id' => $user->id,
        ]);
    }

    public function test_owner_can_update_and_delete_own_post(): void
    {
        $owner = User::factory()->create();
        $post = Post::factory()->for($owner)->create();
        Sanctum::actingAs($owner);

        $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Updated Title',
            'content' => 'Updated content.',
        ])->assertStatus(200)
            ->assertJsonPath('data.title', 'Updated Title');

        $this->deleteJson("/api/posts/{$post->id}")
            ->assertStatus(200)
            ->assertJson(['message' => 'Post deleted successfully.']);

        $this->assertDatabaseMissing('posts', ['id' => $post->id]);
    }

    public function test_other_user_cannot_update_or_delete_someone_elses_post(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $post = Post::factory()->for($owner)->create();

        Sanctum::actingAs($otherUser);

        $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Hacked Title',
            'content' => 'Hacked content.',
        ])->assertStatus(403);

        $this->deleteJson("/api/posts/{$post->id}")
            ->assertStatus(403);

        $this->assertDatabaseHas('posts', ['id' => $post->id]);
    }
}
