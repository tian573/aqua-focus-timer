// FIXED: Deploy Mythical Fish with proper parent document
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { MYTHICAL_FISH } from '../data/fishDataStructure';

export const deployMythicalFishOnly = async () => {
  try {
    console.log('='.repeat(50));
    console.log('🚀 MYTHICAL FISH DEPLOYMENT (FIXED)');
    console.log('='.repeat(50));
    
    // CHECK AUTHENTICATION
    const currentUser = auth().currentUser;
    if (!currentUser) {
      console.error('❌ No user authenticated!');
      return { 
        success: false, 
        message: 'You must be logged in to deploy fish' 
      };
    }
    
    console.log('✅ User authenticated:', currentUser.uid);
    
    // STEP 1: Create the mythical area document with metadata
    console.log('📝 Step 1: Creating mythical area document...');
    const mythicalAreaRef = firestore()
      .collection('fishDatabase')
      .doc('mythical');
    
    await mythicalAreaRef.set({
      id: 'mythical',
      name: 'Mythical',
      description: 'Legendary creatures that exist beyond the realm of normal fishing',
      difficulty: 'Mythical',
      unlocked: true,
      requiredLevel: 0,
    });
    
    console.log('✅ Mythical area document created');
    
    // STEP 2: Deploy mythical fish to subcollection
    console.log('📝 Step 2: Deploying mythical fish to subcollection...');
    const batch = firestore().batch();
    let batchCount = 0;
    
    MYTHICAL_FISH.forEach((fish, index) => {
      console.log(`\n--- Fish #${index + 1}: ${fish.name} ---`);
      
      const fishRef = firestore()
        .collection('fishDatabase')
        .doc('mythical')
        .collection('fish')
        .doc(fish.id);
      
      const fishData = {
        id: fish.id,
        name: fish.name,
        rarity: fish.rarity,
        description: fish.description,
        baseValue: fish.baseValue,
        mutation: fish.mutation || null,
        isMutation: fish.isMutation || false,
        mutationFrom: fish.mutationFrom || null,
      };
      
      batch.set(fishRef, fishData);
      batchCount++;
      console.log(`✅ Added to batch: ${fish.name}`);
    });
    
    console.log(`\n💾 Committing ${batchCount} mythical fish...`);
    await batch.commit();
    
    // STEP 3: Verify deployment
    console.log('\n🔍 Step 3: Verifying deployment...');
    const verifySnapshot = await firestore()
      .collection('fishDatabase')
      .doc('mythical')
      .collection('fish')
      .get();
    
    console.log(`✅ Verified: ${verifySnapshot.docs.length} fish in database`);
    
    verifySnapshot.docs.forEach(doc => {
      const fish = doc.data();
      console.log(`  - ${fish.name} (${doc.id})`);
    });
    
    console.log('='.repeat(50));
    console.log('🎉 DEPLOYMENT SUCCESSFUL!');
    console.log(`✅ Deployed ${batchCount} mythical fish`);
    console.log('='.repeat(50));
    
    return { 
      success: true, 
      message: `Successfully deployed ${batchCount} mythical fish!` 
    };
    
  } catch (error) {
    console.log('='.repeat(50));
    console.error('❌ DEPLOYMENT FAILED');
    console.error('Error:', error);
    console.log('='.repeat(50));
    
    return { 
      success: false, 
      message: `Deployment failed: ${error.message}` 
    };
  }
};