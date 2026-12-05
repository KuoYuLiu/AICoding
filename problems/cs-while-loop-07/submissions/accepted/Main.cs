using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int a = int.Parse(Console.ReadLine());
        int[] gs = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int count = 0;
        while (count < gs.Length)
        {
            int g = gs[count++];
            if (g < a) Console.WriteLine("bigger");
            else if (g > a) Console.WriteLine("smaller");
            else
            {
                Console.WriteLine("correct");
                break;
            }
        }
        Console.WriteLine(count);
    }
}
