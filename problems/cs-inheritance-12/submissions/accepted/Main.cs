using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Product {
        public string Name;
        public long Price, Qty;

        public Product(string name, long price, long qty) {
            Name = name;
            Price = price;
            Qty = qty;
        }

        public virtual long FinalPrice() {
            return Price * Qty;
        }
    }

    class DiscountProduct : Product {
        int percent;

        public DiscountProduct(string name, long price, long qty, int percent) : base(name, price, qty) {
            this.percent = percent;
        }

        public override long FinalPrice() {
            return base.FinalPrice() * (100 - percent) / 100;
        }
    }

    class BundleProduct : Product {
        public BundleProduct(string name, long price, long qty) : base(name, price, qty) {}

        public override long FinalPrice() {
            return Price * (Qty - Qty / 3);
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
        int n = NextInt();
        long total = 0;
        for (int i = 0; i < n; i++) {
            string kind = Next(), name = Next();
            long price = NextLong(), qty = NextLong();
            Product p;
            if (kind == "discount") p = new DiscountProduct(name, price, qty, NextInt());
            else if (kind == "bundle") p = new BundleProduct(name, price, qty);
            else p = new Product(name, price, qty);
            Console.WriteLine(p.Name + " " + p.FinalPrice());
            total += p.FinalPrice();
        }
        Console.WriteLine("total " + total);
    }
}
