using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int sum = 0, pos = 0;
        foreach (int x in a) {
            sum += x;
            if (x > 0) pos++;
        }
        Console.WriteLine(sum + " " + pos);
    }
}
