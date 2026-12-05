using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var rows = new List<string>();
        for (int i = 0; i < n; i++) rows.Add(Console.ReadLine().Trim());
        File.WriteAllLines("grades.csv", rows);
        using (var rep = new StreamWriter("report.txt")) {
            foreach (string line in File.ReadAllLines("grades.csv")) {
                string[] f = line.Split(',');
                int total = f.Skip(1).Sum(int.Parse);
                rep.WriteLine(f[0] + " " + total);
            }
        }
        string top = "";
        int best = -1;
        foreach (string line in File.ReadAllLines("report.txt")) {
            Console.WriteLine(line);
            string[] p = line.Split(' ');
            int total = int.Parse(p[1]);
            if (total > best) {
                best = total;
                top = p[0];
            }
        }
        Console.WriteLine("top: " + top);
    }
}
