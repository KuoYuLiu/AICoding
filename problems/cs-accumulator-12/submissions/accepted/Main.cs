using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine();
        int up = 0, low = 0, other = 0;
        foreach (char c in s) {
            if (c >= 'A' && c <= 'Z') up++;
            else if (c >= 'a' && c <= 'z') low++;
            else other++;
        }
        Console.WriteLine(up + " " + low + " " + other);
    }
}
