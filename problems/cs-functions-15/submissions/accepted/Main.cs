using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int total = 0, combo = 0;

    static void hit(int kind) {
        if (kind == 3) {
            total = total >= 30 ? total - 30 : 0;
            combo = 0;
            return;
        }
        total += kind == 1 ? 10 : 50;
        if (++combo == 3) {
            total += 100;
            combo = 0;
        }
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) hit(int.Parse(t));
        Console.WriteLine(total);
    }
}
