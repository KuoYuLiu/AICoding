using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 1; i <= n; i++)
        {
            if (i > 1) Console.Write(" ");
            Console.Write(i);
        }
        Console.WriteLine();
    }
}
