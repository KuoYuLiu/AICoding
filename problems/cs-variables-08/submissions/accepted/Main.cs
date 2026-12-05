using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        double money = double.Parse(p[0]), rate = double.Parse(p[1]);
        int years = int.Parse(p[2]);
        for (int y = 1; y <= years; y++)
        {
            money = money * (1 + rate / 100);
            Console.WriteLine(money.ToString("F2"));
        }
    }
}
