import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import config from "./config/config.js";
import userModel from "./models/User.js";
import categoryModel from "./models/Category.js";
import recipeModel from "./models/Recipe.js";
import { USER, ADMIN } from "./constants/role.js";

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(config.mongoDBUrl, {
      dbName: config.dbName,
    });
    console.log("✅ Database Connected");
  } catch (error) {
    console.log("❌ Database Connection Error:", error);
    process.exit(1);
  }
};

// Seed data
const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...\n");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await userModel.deleteMany({});
    await categoryModel.deleteMany({});
    await recipeModel.deleteMany({});
    console.log("✅ Existing data cleared\n");

    // Create Users
    console.log("👥 Creating users...");
    const hashedPassword = await bcrypt.hash("password123", 10);
    
    const users = await userModel.insertMany([
      {
        fullName: "Admin User",
        email: "admin@recipehub.com",
        password: hashedPassword,
        role: [ADMIN, USER],
        bio: "RecipeHub Administrator",
        profileImage: {
          url: "https://randomuser.me/api/portraits/men/1.jpg",
          public_url: ""
        }
      },
      {
        fullName: "John Doe",
        email: "john@example.com",
        password: hashedPassword,
        role: [USER],
        bio: "Food enthusiast and home chef",
        profileImage: {
          url: "https://randomuser.me/api/portraits/men/32.jpg",
          public_url: ""
        }
      },
      {
        fullName: "Jane Smith",
        email: "jane@example.com",
        password: hashedPassword,
        role: [USER],
        bio: "Professional chef specializing in Nepali cuisine",
        profileImage: {
          url: "https://randomuser.me/api/portraits/women/44.jpg",
          public_url: ""
        }
      },
      {
        fullName: "Mike Wilson",
        email: "mike@example.com",
        password: hashedPassword,
        role: [USER],
        bio: "Cooking is my passion!",
        profileImage: {
          url: "https://randomuser.me/api/portraits/men/52.jpg",
          public_url: ""
        }
      }
    ]);
    console.log(`✅ Created ${users.length} users`);
    console.log("   📧 Login credentials: email: admin@recipehub.com, password: password123");
    console.log("   📧 Login credentials: email: john@example.com, password: password123\n");

    // Create Categories
    console.log("📁 Creating categories...");
    const categories = await categoryModel.insertMany([
      {
        name: "Appetizers",
        image: {
          url: "https://images.unsplash.com/photo-1599974982760-46f2a8e6c3f8",
          public_id: ""
        }
      },
      {
        name: "Main Course",
        image: {
          url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
          public_id: ""
        }
      },
      {
        name: "Desserts",
        image: {
          url: "https://images.unsplash.com/photo-1551024506-0bccd828d307",
          public_id: ""
        }
      },
      {
        name: "Drinks",
        image: {
          url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b",
          public_id: ""
        }
      },
      {
        name: "Nepali Cuisine",
        image: {
          url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe",
          public_id: ""
        }
      },
      {
        name: "Vegetarian",
        image: {
          url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
          public_id: ""
        }
      }
    ]);
    console.log(`✅ Created ${categories.length} categories\n`);

    // Create Recipes
    console.log("🍳 Creating recipes...");
    const recipes = await recipeModel.insertMany([
      {
        title: "Traditional Nepali Momo",
        description: "Delicious steamed dumplings filled with spiced chicken, a popular Nepali dish perfect for any occasion.",
        ingredients: [
          "500g ground chicken",
          "2 cups all-purpose flour",
          "1 onion, finely chopped",
          "3 cloves garlic, minced",
          "1 inch ginger, grated",
          "2 tbsp soy sauce",
          "1 tsp cumin powder",
          "Salt and pepper to taste",
          "Fresh cilantro"
        ],
        instructions: [
          "Mix flour with water to make a smooth dough. Let it rest for 30 minutes.",
          "Combine ground chicken with onion, garlic, ginger, soy sauce, and spices.",
          "Roll out small circles from the dough.",
          "Place filling in the center and fold into pleats to seal.",
          "Steam momos for 15-20 minutes until cooked through.",
          "Serve hot with spicy tomato chutney."
        ],
        preparationTime: 60,
        servings: 4,
        nutrients: ["Protein: 25g", "Carbs: 45g", "Fat: 12g", "Calories: 380"],
        image: {
          url: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c",
          public_id: ""
        },
        category: categories[4]._id, // Nepali Cuisine
        createdBy: users[2]._id, // Jane Smith
        ratings: [
          { user: users[0]._id, score: 5 },
          { user: users[1]._id, score: 5 },
          { user: users[3]._id, score: 4 }
        ],
        averageRating: 4.7
      },
      {
        title: "Dal Bhat - Nepali Staple",
        description: "The quintessential Nepali meal consisting of lentil soup served with rice, vegetables, and pickles.",
        ingredients: [
          "1 cup red lentils",
          "2 cups basmati rice",
          "1 onion, chopped",
          "2 tomatoes, diced",
          "3 cloves garlic",
          "1 tsp turmeric",
          "1 tsp cumin seeds",
          "2 tbsp ghee",
          "Salt to taste",
          "Fresh cilantro"
        ],
        instructions: [
          "Wash and cook rice according to package instructions.",
          "Boil lentils with turmeric until soft and mushy.",
          "In a pan, heat ghee and add cumin seeds.",
          "Add onion, garlic, and tomatoes. Cook until soft.",
          "Add cooked lentils and simmer for 10 minutes.",
          "Serve dal over rice with vegetables and pickle."
        ],
        preparationTime: 45,
        servings: 4,
        nutrients: ["Protein: 18g", "Carbs: 65g", "Fat: 8g", "Calories: 420"],
        image: {
          url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe",
          public_id: ""
        },
        category: categories[1]._id, // Main Course
        createdBy: users[2]._id,
        ratings: [
          { user: users[0]._id, score: 5 },
          { user: users[1]._id, score: 5 },
          { user: users[3]._id, score: 5 }
        ],
        averageRating: 5
      },
      {
        title: "Sel Roti - Sweet Rice Bread",
        description: "Traditional Nepali ring-shaped sweet bread made from rice flour, perfect for festivals and celebrations.",
        ingredients: [
          "2 cups rice flour",
          "1/2 cup sugar",
          "1 ripe banana, mashed",
          "1/2 cup yogurt",
          "1/4 tsp cardamom powder",
          "Oil for deep frying",
          "Water as needed"
        ],
        instructions: [
          "Mix rice flour, sugar, mashed banana, yogurt, and cardamom.",
          "Add water gradually to make a smooth batter.",
          "Let the batter rest for 30 minutes.",
          "Heat oil in a deep pan.",
          "Pour batter in a circular motion to form rings.",
          "Fry until golden brown on both sides.",
          "Drain on paper towels and serve warm."
        ],
        preparationTime: 50,
        servings: 6,
        nutrients: ["Protein: 4g", "Carbs: 52g", "Fat: 15g", "Calories: 350"],
        image: {
          url: "https://images.unsplash.com/photo-1509440159596-0249088772ff",
          public_id: ""
        },
        category: categories[2]._id, // Desserts
        createdBy: users[1]._id, // John Doe
        ratings: [
          { user: users[0]._id, score: 4 },
          { user: users[2]._id, score: 5 }
        ],
        averageRating: 4.5
      },
      {
        title: "Chatamari - Nepali Pizza",
        description: "A traditional Newari dish, often called Nepali pizza, made with rice flour crepe topped with meat and eggs.",
        ingredients: [
          "2 cups rice flour",
          "200g ground meat",
          "2 eggs",
          "1 onion, chopped",
          "2 green chilies, chopped",
          "Fresh cilantro",
          "Salt and spices to taste",
          "Oil for cooking"
        ],
        instructions: [
          "Mix rice flour with water to make a thin batter.",
          "Heat a flat pan and grease lightly.",
          "Pour batter in a circular motion to form a thin crepe.",
          "Sprinkle ground meat, onion, chilies on top.",
          "Crack an egg in the center.",
          "Cover and cook until egg is set and edges are crispy.",
          "Garnish with cilantro and serve hot."
        ],
        preparationTime: 30,
        servings: 4,
        nutrients: ["Protein: 22g", "Carbs: 38g", "Fat: 14g", "Calories: 360"],
        image: {
          url: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
          public_id: ""
        },
        category: categories[0]._id, // Appetizers
        createdBy: users[2]._id,
        ratings: [
          { user: users[1]._id, score: 4 },
          { user: users[3]._id, score: 4 }
        ],
        averageRating: 4
      },
      {
        title: "Yomari - Sweet Dumpling",
        description: "A traditional Newari delicacy, steamed dumplings filled with sweet mixture of molasses and sesame seeds.",
        ingredients: [
          "2 cups rice flour",
          "1 cup chaku (molasses)",
          "1/2 cup sesame seeds",
          "1/4 cup coconut, grated",
          "1/4 tsp cardamom powder",
          "Warm water for dough"
        ],
        instructions: [
          "Mix rice flour with warm water to make a smooth dough.",
          "Prepare filling by mixing chaku, sesame seeds, coconut, and cardamom.",
          "Take small portions of dough and shape into oval cups.",
          "Fill with the sweet mixture and seal the edges.",
          "Steam yomari for 15-20 minutes.",
          "Serve warm as a dessert or snack."
        ],
        preparationTime: 40,
        servings: 6,
        nutrients: ["Protein: 6g", "Carbs: 58g", "Fat: 10g", "Calories: 340"],
        image: {
          url: "https://images.unsplash.com/photo-1563805042-7684c019e1cb",
          public_id: ""
        },
        category: categories[2]._id, // Desserts
        createdBy: users[2]._id,
        ratings: [
          { user: users[0]._id, score: 5 },
          { user: users[1]._id, score: 5 },
          { user: users[3]._id, score: 5 }
        ],
        averageRating: 5
      },
      {
        title: "Vegetable Stir Fry",
        description: "A healthy and colorful mix of fresh vegetables stir-fried with aromatic spices and herbs.",
        ingredients: [
          "2 cups mixed vegetables (broccoli, carrots, bell peppers)",
          "2 tbsp olive oil",
          "3 cloves garlic, minced",
          "1 inch ginger, grated",
          "2 tbsp soy sauce",
          "1 tsp sesame oil",
          "Salt and pepper to taste",
          "Sesame seeds for garnish"
        ],
        instructions: [
          "Heat olive oil in a wok or large pan.",
          "Add garlic and ginger, sauté for 30 seconds.",
          "Add vegetables and stir-fry on high heat for 5-7 minutes.",
          "Add soy sauce, sesame oil, salt, and pepper.",
          "Toss well until vegetables are tender-crisp.",
          "Garnish with sesame seeds and serve hot."
        ],
        preparationTime: 20,
        servings: 3,
        nutrients: ["Protein: 5g", "Carbs: 18g", "Fat: 10g", "Calories: 180"],
        image: {
          url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
          public_id: ""
        },
        category: categories[5]._id, // Vegetarian
        createdBy: users[1]._id,
        ratings: [
          { user: users[0]._id, score: 4 },
          { user: users[2]._id, score: 4 }
        ],
        averageRating: 4
      },
      {
        title: "Mango Lassi",
        description: "A refreshing Indian yogurt-based drink blended with sweet mangoes, perfect for hot summer days.",
        ingredients: [
          "2 ripe mangoes, peeled and diced",
          "2 cups plain yogurt",
          "1/2 cup milk",
          "3 tbsp sugar (adjust to taste)",
          "1/4 tsp cardamom powder",
          "Ice cubes",
          "Mint leaves for garnish"
        ],
        instructions: [
          "Add mango pieces, yogurt, milk, and sugar to a blender.",
          "Add cardamom powder and ice cubes.",
          "Blend until smooth and creamy.",
          "Taste and adjust sweetness if needed.",
          "Pour into glasses and garnish with mint leaves.",
          "Serve chilled immediately."
        ],
        preparationTime: 10,
        servings: 4,
        nutrients: ["Protein: 6g", "Carbs: 42g", "Fat: 3g", "Calories: 220"],
        image: {
          url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b",
          public_id: ""
        },
        category: categories[3]._id, // Drinks
        createdBy: users[3]._id, // Mike Wilson
        ratings: [
          { user: users[0]._id, score: 5 },
          { user: users[1]._id, score: 4 }
        ],
        averageRating: 4.5
      },
      {
        title: "Chicken Curry",
        description: "A rich and flavorful chicken curry with aromatic spices, perfect served with rice or naan bread.",
        ingredients: [
          "1 kg chicken, cut into pieces",
          "2 onions, finely chopped",
          "3 tomatoes, pureed",
          "4 cloves garlic, minced",
          "1 inch ginger, grated",
          "2 tbsp curry powder",
          "1 tsp turmeric",
          "1 cup coconut milk",
          "3 tbsp oil",
          "Salt to taste",
          "Fresh cilantro"
        ],
        instructions: [
          "Heat oil in a large pot and sauté onions until golden.",
          "Add garlic and ginger, cook for 1 minute.",
          "Add curry powder and turmeric, stir for 30 seconds.",
          "Add chicken pieces and brown on all sides.",
          "Add tomato puree and cook for 5 minutes.",
          "Pour in coconut milk and simmer for 25-30 minutes.",
          "Garnish with cilantro and serve with rice."
        ],
        preparationTime: 50,
        servings: 6,
        nutrients: ["Protein: 35g", "Carbs: 12g", "Fat: 18g", "Calories: 380"],
        image: {
          url: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398",
          public_id: ""
        },
        category: categories[1]._id, // Main Course
        createdBy: users[1]._id,
        ratings: [
          { user: users[0]._id, score: 5 },
          { user: users[2]._id, score: 5 },
          { user: users[3]._id, score: 4 }
        ],
        averageRating: 4.7
      }
    ]);
    console.log(`✅ Created ${recipes.length} recipes\n`);

    console.log("🎉 Database seeding completed successfully!\n");
    console.log("📊 Summary:");
    console.log(`   - ${users.length} users created`);
    console.log(`   - ${categories.length} categories created`);
    console.log(`   - ${recipes.length} recipes created`);
    console.log("\n🔐 Test Login Credentials:");
    console.log("   Admin: admin@recipehub.com / password123");
    console.log("   User: john@example.com / password123");
    console.log("   User: jane@example.com / password123");
    console.log("   User: mike@example.com / password123");

  } catch (error) {
    console.error("❌ Seeding error:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n✅ Database connection closed");
    process.exit(0);
  }
};

// Run seeder
(async () => {
  await connectDB();
  await seedDatabase();
})();

