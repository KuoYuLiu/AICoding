using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int r = Console.ReadLine().Split().Select(int.Parse).First();
        for (int i = 0; i < r; i++)
            Console.WriteLine(Console.ReadLine().Split().Select(int.Parse).Sum());
    }
}
