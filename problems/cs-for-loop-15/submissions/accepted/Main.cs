using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine();
        int letters = 0, digits = 0, spaces = 0, others = 0;
        foreach (char c in s)
        {
            if (char.IsLetter(c)) letters++;
            else if (char.IsDigit(c)) digits++;
            else if (c == ' ') spaces++;
            else others++;
        }
        Console.WriteLine($"{letters} {digits} {spaces} {others}");
    }
}
