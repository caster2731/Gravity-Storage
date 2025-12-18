export interface FileNode {
    name: string;
    path: string;
    type: 'file' | 'directory' | 'directory_summary';
    size: number;
    category?: string; // Hex color
    children?: FileNode[];
}
