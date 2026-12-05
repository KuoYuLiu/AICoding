using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++)
                Console.Write(i == 0 || i == n - 1 || j == 0 || j == n - 1 ? '*' : ' ');
            Console.WriteLine();
        }
    }
}
