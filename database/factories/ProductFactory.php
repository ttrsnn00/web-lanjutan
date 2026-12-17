<?php

namespace Database\Factories;

use App\Enums\ProductType;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'category_id' => Category::factory(),
            'name' => ucfirst($this->faker->words(2, true)),
            'product_type' => $this->faker->randomElement(ProductType::cases()),
            'plant_size' => $this->faker->optional()->randomElement(['15-20 cm', '30-40 cm', 'Polybag 20']),
            'growing_medium' => $this->faker->optional()->randomElement(['Sekam bakar & kompos', 'Cocopeat & humus']),
            'care_guide' => $this->faker->optional()->paragraph(),
            'price' => $this->faker->randomFloat(2, 15000, 250000),
            'stock' => $this->faker->numberBetween(0, 50),
            'low_stock_threshold' => 5,
            'description' => $this->faker->optional()->paragraph(),
            'image' => null,
            'is_active' => true,
        ];
    }
}
