using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int[] val = { 1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1 };
        string[] sym = { "M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I" };
        string output = "";
        for (int i = 0; i < 13; i++)
            while (n >= val[i])
            {
                output += sym[i];
                n -= val[i];
            }
        Console.WriteLine(output);
    }
}
