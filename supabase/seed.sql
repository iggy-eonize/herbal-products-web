-- Seed products
INSERT INTO products (slug, name, scientific_name, subtitle, description, short_description, category, price, original_price, unit, count, dosage, benefits, ingredients, images, thumbnail, in_stock, low_stock, featured, moq) VALUES
(
  'moringa',
  'Moringa',
  'Moringa oleifera',
  'The Most Nutritious Plant in the World',
  'Our premium Moringa capsules are sourced from the pristine farms of Catanduanes. Known as the ''Miracle Tree,'' Moringa oleifera is packed with 90+ nutrients, 46 antioxidants, and all 9 essential amino acids. Each capsule delivers pure, concentrated nutrition to support your daily wellness journey.',
  'Pure Moringa oleifera capsules for energy, immunity, and overall wellness. 500mg × 50 capsules.',
  'capsule',
  45000, -- ₱450 in centavos
  52000, -- ₱520 in centavos
  'capsules',
  '50 capsules',
  '500 mg | 50 Capsules',
  ARRAY[
    'Boost Energy for Active Lifestyle',
    'Antioxidant for Good Night Sleep',
    'Supports Lactating / Breastfeeding',
    'Better Digestion & Bowel Movement',
    'Enhancing the Immune System',
    'Rich in Antioxidants',
    'Supports Joint Health',
    'Promotes Healthy Blood Sugar Levels'
  ],
  ARRAY[
    '100% Pure Moringa oleifera leaf powder',
    'Vegetable cellulose capsule'
  ],
  ARRAY['/images/moringa-1.jpg', '/images/moringa-2.jpg', '/images/moringa-3.jpg'],
  '/images/moringa-thumb.jpg',
  TRUE,
  FALSE,
  TRUE,
  1
),
(
  'turmeric-black-pepper',
  'Turmeric with Black Pepper',
  'Curcuma longa',
  'Enhanced Curcumin Absorption',
  'Our Turmeric with Black Pepper capsules combine the powerful anti-inflammatory properties of curcumin with piperine from black pepper, which enhances curcumin absorption by up to 2000%. Sourced from organically grown turmeric roots in Catanduanes.',
  'Curcuma longa with black pepper for maximum absorption. Anti-inflammatory, joint support, liver detox. 500mg × 50 capsules.',
  'capsule',
  48000, -- ₱480 in centavos
  55000, -- ₱550 in centavos
  'capsules',
  '50 capsules',
  '500 mg | 50 Capsules',
  ARRAY[
    'Powerful Anti-Inflammatory',
    'Joint Pain & Rheumatism Relief',
    'Liver Detoxifier & Support',
    'Helps Control Blood Sugar',
    'Supports Weight Management',
    'Rich in Antioxidants',
    'Cancer Prevention Support',
    'Digestive Health'
  ],
  ARRAY[
    'Turmeric root extract (Curcuma longa) - 95% curcuminoids',
    'Black pepper extract (Piper nigrum) - 95% piperine',
    'Vegetable cellulose capsule'
  ],
  ARRAY['/images/turmeric-1.jpg', '/images/turmeric-2.jpg', '/images/turmeric-3.jpg'],
  '/images/turmeric-thumb.jpg',
  TRUE,
  FALSE,
  TRUE,
  1
),
(
  'gotu-kola-oil',
  'Gotu Kola (Cica) Oil',
  'Centella asiatica',
  'Skin Regeneration & Collagen Boost',
  'Our Gotu Kola Oil is a premium topical formulation infused with Centella asiatica, known as the ''herb of longevity.'' Blended with coconut oil, vitamin E, lavender, and rose oils for deep skin nourishment. Promotes collagen synthesis, wound healing, and scalp health.',
  'Centella asiatica infused oil for skin repair, collagen boost, and hair health. 120ml bottle.',
  'oil',
  52000, -- ₱520 in centavos
  60000, -- ₱600 in centavos
  'ml',
  '120 ml',
  '120 ml',
  ARRAY[
    'Stimulates Collagen Synthesis',
    'Skin Toner & Firmer',
    'Heals Wounds, Burns & Scars',
    'Fights Cellulite',
    'Reduces Hair Loss, Improves Scalp Circulation',
    'Soothes Eczema & Psoriasis',
    'Anti-Aging Properties',
    'Reduces Stretch Marks'
  ],
  ARRAY[
    'Coconut oil (Cocos nucifera)',
    'Gotu Kola extract (Centella asiatica)',
    'Vitamin E (Tocopherol)',
    'Lavender essential oil (Lavandula angustifolia)',
    'Rose essential oil (Rosa damascena)'
  ],
  ARRAY['/images/gotu-kola-1.jpg', '/images/gotu-kola-2.jpg', '/images/gotu-kola-3.jpg'],
  '/images/gotu-kola-thumb.jpg',
  TRUE,
  FALSE,
  TRUE,
  1
),
(
  'chanca-piedra',
  'Chanca Piedra',
  'Phyllanthus niruri',
  'Stone Breaker',
  'Traditionally known as ''Stone Breaker,'' Chanca Piedra has been used for centuries in Ayurvedic and Amazonian medicine for kidney and gallbladder health. Our capsules contain pure Phyllanthus niruri to support urinary tract health, liver detoxification, and healthy blood pressure.',
  'Phyllanthus niruri for kidney stones, gallstones, and liver support. 500mg × 50 capsules.',
  'capsule',
  46000, -- ₱460 in centavos
  53000, -- ₱530 in centavos
  'capsules',
  '50 capsules',
  '500 mg | 50 Capsules',
  ARRAY[
    'Breaks Up Kidney Stones & Gallstones',
    'Detoxifies the Liver',
    'Supports Healthy Kidney Function',
    'Lowers Blood Pressure',
    'Antimicrobial Properties',
    'Natural Anti-Inflammatory',
    'Reduces Fever Symptoms',
    'Promotes Healthy Blood Sugar Levels',
    'Increases Urinary Flow'
  ],
  ARRAY[
    '100% Pure Phyllanthus niruri herb powder',
    'Vegetable cellulose capsule'
  ],
  ARRAY['/images/chanca-piedra-1.jpg', '/images/chanca-piedra-2.jpg', '/images/chanca-piedra-3.jpg'],
  '/images/chanca-piedra-thumb.jpg',
  TRUE,
  FALSE,
  TRUE,
  1
);
