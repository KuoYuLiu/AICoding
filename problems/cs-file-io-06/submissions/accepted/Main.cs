using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        File.WriteAllText("src.txt", Console.ReadLine() + "\n");
        int count = 0;
        using (var r = new StreamReader("src.txt"))
        using (var w = new StreamWriter("dst.txt")) {
            int c;
            while ((c = r.Read()) != -1) {
                w.Write(char.ToUpper((char)c));
                count++;
            }
        }
        Console.WriteLine(File.ReadAllLines("dst.txt")[0]);
        Console.WriteLine(count);
    }
}
