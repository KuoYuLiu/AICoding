using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        using (var w = new StreamWriter("scores.txt")) {
            for (int i = 0; i < n; i++) w.WriteLine(Console.ReadLine().Trim());
        }
        int count = 0, sum = 0;
        foreach (string line in File.ReadAllLines("scores.txt")) {
            string[] p = line.Split(' ');
            int score = int.Parse(p[1]);
            if (score >= 60) Console.WriteLine(p[0]);
            sum += score;
            count++;
        }
        Console.WriteLine(((double)sum / count).ToString("F1"));
    }
}
