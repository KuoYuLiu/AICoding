using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        string[] nums = Console.ReadLine().Split();
        File.WriteAllLines("nums.txt", nums);
        long sum = 0;
        foreach (string line in File.ReadAllLines("nums.txt")) sum += long.Parse(line);
        Console.WriteLine(sum);
    }
}
