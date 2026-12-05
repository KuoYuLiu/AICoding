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
        for (int i = 0; i < n; i++) rows.Add(Console.ReadLine());
        File.WriteAllLines("diary.txt", rows);
        int no = 0;
        using (var w = new StreamWriter("numbered.txt")) {
            foreach (string line in File.ReadAllLines("diary.txt")) {
                if (line.Length == 0) w.WriteLine();
                else w.WriteLine((++no).ToString("D3") + ": " + line);
            }
        }
        foreach (string line in File.ReadAllLines("numbered.txt")) Console.WriteLine(line);
    }
}
