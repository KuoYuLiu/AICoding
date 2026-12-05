using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        double total = 0;
        for (int i = 0; i < n; i++)
        {
            string[] p = Console.ReadLine().Split();
            double price = double.Parse(p[1]);
            int qty = int.Parse(p[2]);
            Console.WriteLine($"{p[0]} x{qty} = {price * qty:F2}");
            total += price * qty;
        }
        Console.WriteLine($"TOTAL {total:F2}");
    }
}
