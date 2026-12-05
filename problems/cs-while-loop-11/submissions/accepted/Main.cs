using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] ops = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int i = 0, opt, score = 0;
        do
        {
            opt = ops[i++];
            if (opt == 1) score += 10;
            else if (opt == 2) score = Math.Max(0, score - 5);
            else if (opt == 3) Console.WriteLine(score);
        } while (opt != 0);
        Console.WriteLine("bye " + score);
    }
}
