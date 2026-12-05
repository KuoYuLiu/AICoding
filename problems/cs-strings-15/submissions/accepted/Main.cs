using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] words = Console.ReadLine().Trim().Split(' ');
        string[] ab = Console.ReadLine().Split();
        for (int i = 0; i < words.Length; i++)
            if (words[i] == ab[0]) words[i] = ab[1];
        Console.WriteLine(string.Join(" ", words));
    }
}
