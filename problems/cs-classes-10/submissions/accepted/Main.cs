using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Item {
        public string Name;
        public long Price, Qty;

        public Item(string name, long price, long qty) {
            Name = name;
            Price = price;
            Qty = qty;
        }
    }

    class Cart {
        private List<Item> items = new List<Item>();

        public void Add(string name, long price, long qty) {
            foreach (Item it in items)
                if (it.Name == name) {
                    it.Qty += qty;
                    return;
                }
            items.Add(new Item(name, price, qty));
        }

        public bool Remove(string name) {
            return items.RemoveAll(it => it.Name == name) > 0;
        }

        public long Total() {
            return items.Sum(it => it.Price * it.Qty);
        }

        public string List() {
            return items.Count == 0 ? "empty" : string.Join(" ", items.Select(it => it.Name + " x" + it.Qty));
        }
    }

    static void Main()
    {
        var cart = new Cart();
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            if (p[0] == "add") cart.Add(p[1], long.Parse(p[2]), long.Parse(p[3]));
            else if (p[0] == "remove") {
                if (!cart.Remove(p[1])) Console.WriteLine("no " + p[1]);
            } else if (p[0] == "total") Console.WriteLine(cart.Total());
            else Console.WriteLine(cart.List());
        }
    }
}
