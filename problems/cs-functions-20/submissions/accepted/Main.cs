using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static List<int> scores = new List<int>();

    static void add(int x) {
        scores.Add(x);
    }

    static void removeAt(int i) {
        if (i < 1 || i > scores.Count) Console.WriteLine("invalid");
        else scores.RemoveAt(i - 1);
    }

    static void printAll() {
        Console.WriteLine(scores.Count == 0 ? "empty" : string.Join(" ", scores));
    }

    static void stats() {
        if (scores.Count == 0) {
            Console.WriteLine("empty");
            return;
        }
        Console.WriteLine(scores.Max() + " " + scores.Min() + " " + ((double)scores.Sum() / scores.Count).ToString("F2"));
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int k = 0; k < q; k++) {
            string[] p = Console.ReadLine().Split();
            if (p[0] == "add") add(int.Parse(p[1]));
            else if (p[0] == "del") removeAt(int.Parse(p[1]));
            else if (p[0] == "list") printAll();
            else stats();
        }
    }
}
