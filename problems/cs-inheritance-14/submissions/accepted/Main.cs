using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    abstract class Node {
        public string Name;

        public Node(string name) {
            Name = name;
        }

        public abstract long Size();
        public abstract int FileCount();
    }

    class FileNode : Node {
        long bytes;

        public FileNode(string name, long bytes) : base(name) {
            this.bytes = bytes;
        }

        public override long Size() { return bytes; }
        public override int FileCount() { return 1; }
    }

    class Folder : Node {
        List<Node> children = new List<Node>();

        public Folder(string name) : base(name) {}

        public void Add(Node child) {
            children.Add(child);
        }

        public override long Size() {
            long total = 0;
            foreach (Node c in children) total += c.Size();
            return total;
        }

        public override int FileCount() {
            int total = 0;
            foreach (Node c in children) total += c.FileCount();
            return total;
        }
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        var all = new Dictionary<string, Node>();
        var folders = new Dictionary<string, Folder>();
        var root = new Folder("root");
        all["root"] = root;
        folders["root"] = root;
        int n = NextInt();
        for (int i = 0; i < n; i++) {
            string kind = Next(), name = Next();
            if (kind == "dir") {
                var d = new Folder(name);
                folders[Next()].Add(d);
                all[name] = d;
                folders[name] = d;
            } else {
                var file = new FileNode(name, NextLong());
                folders[Next()].Add(file);
                all[name] = file;
            }
        }
        int m = NextInt();
        for (int i = 0; i < m; i++) {
            Node node = all[Next()];
            Console.WriteLine(node.Name + " " + node.Size() + " " + node.FileCount());
        }
    }
}
