const fs = require('fs');
const path = require('path');

let imageMap = { workouts: {}, foods: {} };
try {
    const mapData = fs.readFileSync(path.join(__dirname, 'cloudinary_map.json'), 'utf8');
    imageMap = JSON.parse(mapData);
} catch (err) {
    console.error("Could not load cloudinary_map.json", err);
}

const getCloudinaryImage = (exerciseName) => {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || 'dad19nox9';
    
    if (!exerciseName) {
        return `https://res.cloudinary.com/${cloudName}/image/upload/v1779119751/workouts/default_gym.jpg`;
    }
    
    let name = exerciseName.toLowerCase().trim();
    
    if (name.includes('paneer')) {
        name = 'paneer_curry';
    } else if (name.includes('smoothie')) {
        name = 'smoothie';
    } else if (name.includes('bulgarian') || name.includes('split squat') || name.includes('split squad')) {
        name = 'bulgarian_splits';
    } else if (name.includes('hip thrust') || name.includes('hips thrust') || name.includes('hip_thrust')) {
        name = 'hips_thrust';
    } else if (name.includes('bench press') || name.includes('push up') || name.includes('pushup') || name.includes('chest press') || name.includes('chest fly') || name.includes('pec fly')) {
        if (name.includes('incline') && name.includes('dumbbell')) {
            name = 'incline_dumbbell_press';
        } else if (name.includes('incline')) {
            name = 'incline_barbell_press';
        } else {
            name = 'bench_press';
        }
    } else if (name.includes('shoulder press') || name.includes('military press') || name.includes('overhead press')) {
        if (name.includes('arnold')) {
            name = 'arnold_shoulder_press';
        } else {
            name = 'shoulder_press';
        }
    } else if (name.includes('lateral raise') || name.includes('side raise')) {
        name = 'lateral_raises';
    } else if (name.includes('face pull')) {
        name = 'face_pull';
    } else if (name.includes('pull up') || name.includes('pullup') || name.includes('chin up') || name.includes('chinup')) {
        name = 'pullup';
    } else if (name.includes('lat pull') || name.includes('pulldown')) {
        name = 'lats_pulldown';
    } else if (name.includes('barbell row') || name.includes('bent over row')) {
        name = 'barbell_row';
    } else if (name.includes('cable row') || name.includes('seated row')) {
        name = 'cable_row';
    } else if (name.includes('hammer curl')) {
        name = 'hammer_curl';
    } else if (name.includes('barbell curl')) {
        name = 'barbell_curl';
    } else if (name.includes('bicep curl') || name.includes('dumbbell curl') || name.includes('bicep')) {
        name = 'dumbbell_curl';
    } else if (name.includes('tricep pushdown') || name.includes('tricep extension') || name.includes('pushdown') || name.includes('tricep') || name.includes('dips') || name.includes('skull')) {
        name = 'tricep_pushdown';
    } else if (name.includes('calf raise') || name.includes('calves raise')) {
        if (name.includes('seated')) {
            name = 'seated_calf_raises';
        } else {
            name = 'standing_calf_raise';
        }
    } else if (name.includes('romanian deadlift') || name.includes('rdl') || name.includes('romainan')) {
        name = 'romainan_deadlift';
    } else if (name.includes('deadlift')) {
        name = 'deadlift';
    } else if (name.includes('leg press')) {
        name = 'leg_press';
    } else if (name.includes('leg extension')) {
        name = 'leg_extension';
    } else if (name.includes('leg curl') || name.includes('hamstring curl')) {
        name = 'leg_curl';
    } else if (name.includes('squat')) {
        name = 'barbell_squats';
    } else if (name.includes('lunges') || name.includes('lunge') || name.includes('step up')) {
        name = 'bulgarian_splits';
    }
    
    const cleanName = name
        .replace(/[^\w\s-]/g, '') // remove special characters like parentheses
        .replace(/[\s_-]+/g, '_'); // replace spaces/hyphens/underscores with single underscore
        
    // Look up in our pre-fetched map
    // We check both workouts and foods in case of misclassification in the script
    if (imageMap.workouts[cleanName]) {
        return imageMap.workouts[cleanName];
    }
    if (imageMap.foods[cleanName]) {
        return imageMap.foods[cleanName];
    }
    
    // Fallback if not found in map
    return `https://res.cloudinary.com/${cloudName}/image/upload/workouts/${cleanName}.jpg`;
};

const getExerciseCategory = (exerciseName) => {
    if (!exerciseName) return 'fullbody';
    
    const name = exerciseName.toLowerCase();
    
    if (name.includes('bench press') || name.includes('incline') || name.includes('push up') || name.includes('chest')) {
        return 'chest';
    }
    if (name.includes('shoulder press') || name.includes('arnold press') || name.includes('lateral raise') || name.includes('face pull') || name.includes('shoulder')) {
        return 'shoulders';
    }
    if (name.includes('pull up') || name.includes('pullups') || name.includes('pulldown') || name.includes('pull-up') || name.includes('row') || name.includes('back')) {
        return 'back';
    }
    if (name.includes('curl') && !name.includes('leg')) {
        return 'biceps';
    }
    if (name.includes('tricep') || name.includes('pushdown')) {
        return 'triceps';
    }
    if (name.includes('squat') || name.includes('leg press') || name.includes('thrust') || name.includes('extension') || name.includes('deadlift') || name.includes('leg curl') || name.includes('hamstring') || name.includes('quad')) {
        return 'legs';
    }
    if (name.includes('calf') || name.includes('calves')) {
        return 'calves';
    }
    
    return 'fullbody';
};

module.exports = { getCloudinaryImage, getExerciseCategory };
