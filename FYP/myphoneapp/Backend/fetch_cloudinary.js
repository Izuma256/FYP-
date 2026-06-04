const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

cloudinary.config({ 
  cloud_name: 'dad19nox9', 
  api_key: '966284221386919', 
  api_secret: 'On2WfAH6Je-npLb4wDs5hsoilS0' 
});

async function fetchImages() {
  try {
    const workouts = {};
    const foods = {};

    let next_cursor = null;
    do {
      const result = await cloudinary.api.resources({
        type: 'upload',
        max_results: 500,
        next_cursor: next_cursor
      });

      result.resources.forEach(res => {
        // Strip the 6-character random suffix if present
        let cleanName = res.public_id;
        const suffixMatch = cleanName.match(/_([a-z0-9]{6})$/i);
        if (suffixMatch) {
            cleanName = cleanName.substring(0, cleanName.length - 7);
        }

        // Determine if it's food or workout based on name patterns or if you have specific logic
        // E.g., veg_breakfast, non_veg_lunch, etc. are foods
        // Anything else might be a workout
        const isFood = cleanName.includes('veg_') || cleanName.includes('yogurt') || cleanName.includes('breakfast') || cleanName.includes('lunch') || cleanName.includes('dinner') || cleanName.includes('snack') || cleanName.includes('bed');
        
        if (isFood) {
          foods[cleanName] = res.secure_url;
        } else {
          workouts[cleanName] = res.secure_url;
        }
      });
      next_cursor = result.next_cursor;
    } while (next_cursor);

    const mapping = { workouts, foods };
    const outPath = path.join(__dirname, 'cloudinary_map.json');
    fs.writeFileSync(outPath, JSON.stringify(mapping, null, 2));
    console.log("Successfully wrote mapping to cloudinary_map.json!");
    console.log(`Found ${Object.keys(workouts).length} workouts and ${Object.keys(foods).length} foods.`);
  } catch (err) {
    console.error("Error fetching from Cloudinary:", err);
  }
}

fetchImages();
