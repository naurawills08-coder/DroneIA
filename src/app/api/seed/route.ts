import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Crop from "@/lib/models/Crop";

export async function GET() {
    await connectDB();

    const cropsData = [
        // Vigne & Vergers
        { category: "Vigne & Vergers", name: "Vigne", diseases: ["Mildiou", "Oïdium", "Botrytis", "Black Rot", "Excoriose", "Flavescence dorée", "Esca"] },
        { category: "Vigne & Vergers", name: "Pommier", diseases: ["Tavelure", "Oïdium", "Feu bactérien", "Chancre", "Moniliose"] },
        { category: "Vigne & Vergers", name: "Poirier", diseases: ["Feu bactérien", "Tavelure", "Psylle", "Moniliose"] },
        { category: "Vigne & Vergers", name: "Prunier", diseases: ["Moniliose", "Rouille", "Pocket Plum", "Chancre bactérien"] },
        { category: "Vigne & Vergers", name: "Pêcher", diseases: ["Cloque du pêcher", "Moniliose", "Oïdium", "Chancre"] },
        { category: "Vigne & Vergers", name: "Cerisier", diseases: ["Moniliose", "Cylindrosporiose", "Chancre bactérien", "Mouche de la cerise"] },
        { category: "Vigne & Vergers", name: "Abricotier", diseases: ["Moniliose", "Enroulement chlorotique", "Chancre bactérien"] },
        { category: "Vigne & Vergers", name: "Olivier", diseases: ["Œil de paon", "Teigne", "Mouche de l'olive", "Xylella fastidiosa"] },
        { category: "Vigne & Vergers", name: "Agrumes", diseases: ["Tristeza", "Mal secco", "Gommose", "Fumagine"] },
        { category: "Vigne & Vergers", name: "Noyer", diseases: ["Bactériose", "Anthracnose"] },
        { category: "Vigne & Vergers", name: "Noisetier", diseases: ["Balanin", "Puceron", "Oïdium"] },
        { category: "Vigne & Vergers", name: "Amandier", diseases: ["Moniliose", "Fusicoccum", "Verticilliose"] },

        // Grandes Cultures
        { category: "Grandes Cultures", name: "Blé", diseases: ["Rouille jaune", "Rouille brune", "Septoriose", "Fusariose", "Oïdium", "Piétin-verse"] },
        { category: "Grandes Cultures", name: "Maïs", diseases: ["Charbon", "Helminthosporiose", "Fusariose", "Pyrale"] },
        { category: "Grandes Cultures", name: "Orge", diseases: ["Rhynchosporiose", "Helminthosporiose", "Rouille naine", "Oïdium"] },
        { category: "Grandes Cultures", name: "Colza", diseases: ["Sclérotiniose", "Phoma", "Alternaria", "Méligèthes"] },
        { category: "Grandes Cultures", name: "Tournesol", diseases: ["Mildiou", "Phomopsis", "Sclérotiniose", "Verticillium"] },
        { category: "Grandes Cultures", name: "Soja", diseases: ["Sclérotiniose", "Rouille asiatique", "Mildiou", "Anthracnose"] },
        { category: "Grandes Cultures", name: "Betterave", diseases: ["Cercosporiose", "Oïdium", "Ramulariose", "Jaunisse"] },
        { category: "Grandes Cultures", name: "Pomme de terre", diseases: ["Mildiou", "Alternariose", "Rhizoctone", "Gale commune", "Doryphore"] },
        { category: "Grandes Cultures", name: "Riz", diseases: ["Pyriculariose", "Helminthosporiose", "Sclérotiniose"] },
        { category: "Grandes Cultures", name: "Avoine", diseases: ["Rouille couronnée", "Oïdium", "Charbon"] },
        { category: "Grandes Cultures", name: "Seigle", diseases: ["Ergot", "Rouille", "Oïdium"] },
        { category: "Grandes Cultures", name: "Sorgho", diseases: ["Anthracnose", "Mildiou"] },
        { category: "Grandes Cultures", name: "Lin", diseases: ["Septoriose", "Fusariose", "Oïdium"] },
        { category: "Grandes Cultures", name: "Chanvre", diseases: ["Botrytis", "Septoriose"] },

        // Légumes (Plein champ)
        { category: "Légumes (Plein champ)", name: "Tomate", diseases: ["Mildiou", "Alternariose", "Oïdium", "Botrytis", "Virus de la mosaïque"] },
        { category: "Légumes (Plein champ)", name: "Carotte", diseases: ["Alternariose", "Oïdium", "Mouche de la carotte", "Sclérotiniose"] },
        { category: "Légumes (Plein champ)", name: "Oignon", diseases: ["Mildiou", "Botrytis", "Fusariose"] },
        { category: "Légumes (Plein champ)", name: "Ail", diseases: ["Rouille", "Pourriture blanche"] },
        { category: "Légumes (Plein champ)", name: "Échalote", diseases: ["Mildiou", "Botrytis"] },
        { category: "Légumes (Plein champ)", name: "Haricot", diseases: ["Graisse", "Anthracnose", "Rouille", "Mosaïque"] },
        { category: "Légumes (Plein champ)", name: "Petit pois", diseases: ["Anthracnose", "Oïdium", "Mildiou"] },
        { category: "Légumes (Plein champ)", name: "Laitue", diseases: ["Mildiou", "Botrytis", "Virus de la mosaïque"] },
        { category: "Légumes (Plein champ)", name: "Chou", diseases: ["Hernie", "Alternariose", "Mildiou"] },
        { category: "Légumes (Plein champ)", name: "Courgette", diseases: ["Oïdium", "Mildiou", "Virus de la mosaïque"] },
        { category: "Légumes (Plein champ)", name: "Concombre", diseases: ["Oïdium", "Mildiou", "Anthracnose"] },
        { category: "Légumes (Plein champ)", name: "Poivron", diseases: ["Mildiou", "Oïdium", "Anthracnose"] },
        { category: "Légumes (Plein champ)", name: "Aubergine", diseases: ["Mildiou", "Verticilliose", "Botrytis"] },
        { category: "Légumes (Plein champ)", name: "Melon", diseases: ["Oïdium", "Mildiou", "Fusariose"] },
        { category: "Légumes (Plein champ)", name: "Pastèque", diseases: ["Anthracnose", "Mildiou", "Fusariose"] },
        { category: "Légumes (Plein champ)", name: "Fraise", diseases: ["Botrytis", "Oïdium", "Mildiou", "Anthracnose"] },
        { category: "Légumes (Plein champ)", name: "Asperge", diseases: ["Rouille", "Fusariose", "Rhizoctone violet"] },

        // Autres
        { category: "Autres", name: "Tabac", diseases: ["Mildiou", "Oïdium", "Mosaïque"] },
        { category: "Autres", name: "Houblon", diseases: ["Mildiou", "Oïdium", "Verticilliose"] },
        { category: "Autres", name: "Lavande", diseases: ["Phytoplasme (Stolbur)", "Pourriture racinaire"] },
        { category: "Autres", name: "Autre", diseases: ["Maladie inconnue"] }
    ];

    try {
        await Crop.deleteMany({}); // Clear existing
        await Crop.insertMany(cropsData);
        return NextResponse.json({ success: true, message: "Database seeded successfully", count: cropsData.length });
    } catch (error) {
        return NextResponse.json({ error: "Seeding failed", details: error }, { status: 500 });
    }
}
