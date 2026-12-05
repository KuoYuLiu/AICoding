using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        string[] name = new string[n];
        int[] score = new int[n];
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            name[i] = p[0];
            score[i] = int.Parse(p[1]);
        }
        for (int i = 1; i < n; i++) {
            string nm = name[i];
            int s = score[i], j = i - 1;
            while (j >= 0 && score[j] < s) {
                name[j + 1] = name[j];
                score[j + 1] = score[j];
                j--;
            }
            name[j + 1] = nm;
            score[j + 1] = s;
        }
        for (int i = 0; i < n; i++) Console.WriteLine(name[i] + " " + score[i]);
    }
}
