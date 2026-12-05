using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int a = 0, b = 0, c = 0, d = 0, f = 0;
        foreach (string t in Console.ReadLine().Split()) {
            int s = int.Parse(t);
            if (s >= 90) a++;
            else if (s >= 80) b++;
            else if (s >= 70) c++;
            else if (s >= 60) d++;
            else f++;
        }
        Console.WriteLine($"A {a}\nB {b}\nC {c}\nD {d}\nF {f}");
    }
}
