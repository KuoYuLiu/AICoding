using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        string head = "   |";
        for (int j = 1; j <= n; j++) head += j.ToString().PadLeft(4);
        Console.WriteLine(head);
        Console.WriteLine("---+" + new string('-', 4 * n));
        for (int i = 1; i <= n; i++)
        {
            string line = i.ToString().PadLeft(2) + " |";
            for (int j = 1; j <= n; j++) line += (i * j).ToString().PadLeft(4);
            Console.WriteLine(line);
        }
    }
}
