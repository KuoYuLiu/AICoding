using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int a = p[0], b = p[1], c = p[2];
        int x = 0, y = 0, steps = 0;
        while (x != c && y != c && steps < 1000)
        {
            if (x == 0) x = a;
            else if (y == b) y = 0;
            else
            {
                int t = Math.Min(x, b - y);
                x -= t;
                y += t;
            }
            steps++;
        }
        Console.WriteLine(x == c || y == c ? steps : -1);
    }
}
