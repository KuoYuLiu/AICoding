import java.util.*;

public class Main {
    static abstract class Node {
        String name;

        Node(String name) {
            this.name = name;
        }

        abstract long size();
        abstract int fileCount();
    }

    static class FileNode extends Node {
        private long bytes;

        FileNode(String name, long bytes) {
            super(name);
            this.bytes = bytes;
        }

        long size() { return bytes; }
        int fileCount() { return 1; }
    }

    static class Folder extends Node {
        private List<Node> children = new ArrayList<>();

        Folder(String name) {
            super(name);
        }

        void add(Node child) {
            children.add(child);
        }

        long size() {
            long total = 0;
            for (Node c : children) total += c.size();
            return total;
        }

        int fileCount() {
            int total = 0;
            for (Node c : children) total += c.fileCount();
            return total;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Map<String, Node> all = new HashMap<>();
        Map<String, Folder> folders = new HashMap<>();
        Folder root = new Folder("root");
        all.put("root", root);
        folders.put("root", root);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), name = sc.next();
            if (kind.equals("dir")) {
                Folder d = new Folder(name);
                folders.get(sc.next()).add(d);
                all.put(name, d);
                folders.put(name, d);
            } else {
                FileNode f = new FileNode(name, sc.nextLong());
                folders.get(sc.next()).add(f);
                all.put(name, f);
            }
        }
        int m = sc.nextInt();
        for (int i = 0; i < m; i++) {
            Node node = all.get(sc.next());
            System.out.println(node.name + " " + node.size() + " " + node.fileCount());
        }
    }
}
