using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    interface IPayable {
        string Name();
        long Amount();
    }

    class Employee : IPayable {
        string who;
        long salary;
        public Employee(string who, long salary) { this.who = who; this.salary = salary; }
        public string Name() { return who; }
        public long Amount() { return salary; }
    }

    class Invoice : IPayable {
        string item;
        long qty, price;
        public Invoice(string item, long qty, long price) { this.item = item; this.qty = qty; this.price = price; }
        public string Name() { return item; }
        public long Amount() { return qty * price; }
    }

    class Contractor : IPayable {
        string who;
        long hours, rate;
        public Contractor(string who, long hours, long rate) { this.who = who; this.hours = hours; this.rate = rate; }
        public string Name() { return who; }
        public long Amount() { return hours * rate; }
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
        var items = new List<IPayable>();
        for (int i = 0; i < n; i++) {
            string kind = Next(), name = Next();
            if (kind == "employee") items.Add(new Employee(name, NextLong()));
            else if (kind == "invoice") items.Add(new Invoice(name, NextLong(), NextLong()));
            else items.Add(new Contractor(name, NextLong(), NextLong()));
        }
        long total = 0;
        foreach (IPayable p in items) {
            Console.WriteLine(p.Name() + " " + p.Amount());
            total += p.Amount();
        }
        Console.WriteLine("total " + total);
    }
}
