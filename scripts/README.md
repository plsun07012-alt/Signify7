# BIM Model Retraining Guide

## Problem
The "sains" gesture shows 0.0% confidence because the current Teachable Machine model lacks proper training samples.

## Solution
Use the uploaded training data to retrain the model with all 10 BIM gestures.

## Steps

### 1. Extract Training Images
Run the extraction script to convert the JSON data into organized image folders:

```bash
node scripts/extract-training-data.js
```

This creates a `training-data/` folder with subfolders for each gesture:
```
training-data/
├── gagal/
├── lulus/
├── peperiksaan/
├── sains/
├── sejarah/
├── pinjam/
├── salin/
├── warna/
├── bahasa/
└── ajar/
```

### 2. Retrain on Teachable Machine

1. **Open Teachable Machine**  
   Go to https://teachablemachine.withgoogle.com/train/image

2. **Create Classes**  
   For each of the 10 gestures, create a class with the exact gesture name

3. **Upload Images**  
   For each class, upload all images from the corresponding folder in `training-data/`

4. **Train the Model**  
   Click "Train Model" and wait for training to complete

5. **Export the Model**  
   - Click "Export Model"
   - Select "TensorFlow.js"
   - Click "Download"
   - You'll get a zip file with: `model.json`, `weights.bin`, and `metadata.json`

### 3. Replace Model Files

Extract the downloaded files and replace the existing model files:
```
client/public/model/
├── model.json      ← Replace with new file
├── weights.bin     ← Replace with new file
└── metadata.json   ← Replace with new file
```

### 4. Test the New Model

Restart the app and test all 10 gestures. The "sains" gesture should now work properly!

## Gesture Descriptions

Remember to perform these gestures correctly:

- **gagal**: Two hands in fists shaking left and right
- **lulus**: Two clenched fists on top of each other followed by a check sign
- **peperiksaan**: Hand writing motion
- **sains**: Two hands in thumbs up signs laid horizontally and rotating
- **sejarah**: Hand pointing backwards
- **pinjam**: Two hands together in borrowing motion
- **salin**: Two hands with one hand on top of the other as if taking and placing something on the palm
- **warna**: Hand waving in rainbow motion
- **bahasa**: Two hands moving outwards like waves
- **ajar**: Hand pointing and teaching motion

## Tips

- Make sure to upload ALL images for each gesture for best accuracy
- The quality scores in the filenames indicate image quality (higher is better)
- Training may take 5-10 minutes depending on the number of images
- Test the new model thoroughly before deploying
