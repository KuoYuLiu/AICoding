using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static string[] readAll() {
        return File.Exists("students.txt") ? File.ReadAllLines("students.txt") : new string[0];
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            if (p[0] == "add") {
                File.AppendAllText("students.txt", p[1] + " " + p[2] + "\n");
            } else if (p[0] == "find") {
                string ans = "not found";
                foreach (string row in readAll()) {
                    string[] r = row.Split(' ');
                    if (r[0] == p[1]) {
                        ans = r[1];
                        break;
                    }
                }
                Console.WriteLine(ans);
            } else {
                Console.WriteLine(readAll().Length);
            }
        }
    }
}
