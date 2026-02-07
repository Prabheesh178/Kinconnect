import { useState, useEffect } from 'react';
import { getAllTiles, saveTile, deleteTile } from '../services/localDatabase';

export const useTiles = () => {
    const [tiles, setTiles] = useState([]);
    const [loading, setLoading] = useState(true);

    const refreshTiles = async () => {
        try {
            const fetchedTiles = await getAllTiles();
            setTiles(fetchedTiles);
        } catch (error) {
            console.error("Failed to load tiles:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const init = async () => {
            const { initializeDatabase } = await import('../services/dbInit');
            await initializeDatabase();
            refreshTiles();
        };
        init();
    }, []);

    const addTile = async (label, imageFile) => {
        try {
            await saveTile(label, imageFile);
            await refreshTiles();
        } catch (error) {
            console.error("Failed to add tile:", error);
            throw error;
        }
    };

    const removeTile = async (id) => {
        try {
            await deleteTile(id);
            await refreshTiles();
        } catch (error) {
            console.error("Failed to delete tile:", error);
            throw error;
        }
    };

    return { tiles, loading, addTile, removeTile, refreshTiles };
};
