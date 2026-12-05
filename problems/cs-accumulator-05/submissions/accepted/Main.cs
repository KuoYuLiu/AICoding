using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), sum = 0, best = -1;
        foreach (string t in Console.ReadLine().Split()) {
            int s = int.Parse(t);
            sum += s;
            if (s > best) best = s;
        }
        Console.WriteLine(((double)sum / n).ToString("F2") + " " + best);
    }
}
