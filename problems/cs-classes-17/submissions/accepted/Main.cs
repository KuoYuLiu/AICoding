using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class LRUCache {
        private readonly int cap;
        private readonly LinkedList<KeyValuePair<int, int>> order = new LinkedList<KeyValuePair<int, int>>();
        private readonly Dictionary<int, LinkedListNode<KeyValuePair<int, int>>> pos = new Dictionary<int, LinkedListNode<KeyValuePair<int, int>>>();

        public LRUCache(int cap) {
            this.cap = cap;
        }

        public int Get(int key) {
            if (!pos.ContainsKey(key)) return -1;
            var node = pos[key];
            order.Remove(node);
            order.AddFirst(node);
            return node.Value.Value;
        }

        public void Put(int key, int value) {
            if (pos.ContainsKey(key)) {
                order.Remove(pos[key]);
                pos.Remove(key);
            }
            pos[key] = order.AddFirst(new KeyValuePair<int, int>(key, value));
            if (order.Count > cap) {
                pos.Remove(order.Last.Value.Key);
                order.RemoveLast();
            }
        }

        public string Keys() {
            return string.Join(" ", order.Select(kv => kv.Key));
        }
    }

    static void Main()
    {
        int[] first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var cache = new LRUCache(first[0]);
        for (int i = 0; i < first[1]; i++) {
            string[] p = Console.ReadLine().Split();
            if (p[0] == "get") Console.WriteLine(cache.Get(int.Parse(p[1])));
            else cache.Put(int.Parse(p[1]), int.Parse(p[2]));
        }
        Console.WriteLine(cache.Keys());
    }
}
