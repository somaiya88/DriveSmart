'use client'

import React, { useState } from 'react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { ArrowLeft, RotateCcw, AlertTriangle, Download } from 'lucide-react'

export const AdminPanel = () => {
  const { navigateTo, exportStudentData, hardResetAllData, currentUser, allStudents } = useApp()
  const [showConfirmReset, setShowConfirmReset] = useState(false)

  const handleHardReset = () => {
    hardResetAllData()
    setShowConfirmReset(false)
    navigateTo('auth')
  }

  const handleExport = () => {
    const data = exportStudentData()
    const csv = convertToCSV(data)
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv))
    element.setAttribute('download', `student-data-${new Date().toISOString().split('T')[0]}.csv`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const convertToCSV = (data: any[]) => {
    const headers = ['ID', 'Full Name', 'Topics Completed', 'Current Level', 'Last Score', 'Final Test', 'Joined At']
    const rows = data.map((student) => [
      student.id,
      student.fullName,
      student.videoTopicsCompleted,
      student.currentActiveLevel,
      student.lastSessionScore || 'N/A',
      student.finalTestResult || 'Not taken',
      new Date(student.joinedAt).toLocaleDateString(),
    ])

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => (typeof cell === 'string' && cell.includes(',') ? `"${cell}"` : cell)).join(',')),
    ].join('\n')

    return csv
  }

  return (
    <div className="min-h-screen bg-background grid-bg scanlines flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary tracking-wider">ADMIN PANEL</h1>
            <p className="text-xs text-muted-foreground uppercase tracking-widest">Master Control • Student Data Management</p>
          </div>
          <Button
            variant="ghost"
            onClick={() => navigateTo('dashboard')}
            className="text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {/* Admin info */}
        <div className="cyber-card mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Logged In As</p>
              <p className="text-lg font-bold text-foreground">{currentUser?.fullName}</p>
              <p className="text-xs text-muted-foreground mt-1">Admin ID: {currentUser?.id.slice(0, 12)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Total Students</p>
              <p className="text-3xl font-bold text-primary">{allStudents.length}</p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Button
            onClick={handleExport}
            className="bg-primary text-primary-foreground hover:bg-primary/90 py-6 font-semibold flex items-center justify-center gap-2"
            disabled={allStudents.length === 0}
          >
            <Download className="w-5 h-5" />
            Export Student Data (CSV)
          </Button>

          <Button
            onClick={() => setShowConfirmReset(true)}
            variant="outline"
            className="border-2 border-accent text-accent hover:bg-accent/10 py-6 font-semibold flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Hard Reset All Data
          </Button>
        </div>

        {/* Student data table */}
        <div className="cyber-card">
          <h2 className="text-2xl font-bold text-foreground mb-6 uppercase tracking-wider">Student Records</h2>

          {allStudents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No student records yet</p>
              <p className="text-xs text-muted-foreground">Students will appear here as they register</p>
            </div>
          ) : (
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-primary/10 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Name</th>
                      <th className="px-4 py-3 text-center font-semibold text-foreground hidden sm:table-cell">Topics</th>
                      <th className="px-4 py-3 text-center font-semibold text-foreground hidden md:table-cell">Level</th>
                      <th className="px-4 py-3 text-center font-semibold text-foreground hidden lg:table-cell">Last Score</th>
                      <th className="px-4 py-3 text-center font-semibold text-foreground">Final Test</th>
                      <th className="px-4 py-3 text-center font-semibold text-foreground hidden sm:table-cell">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {allStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-muted/5 transition-colors">
                        <td className="px-4 py-3 text-foreground font-semibold">{student.fullName}</td>
                        <td className="px-4 py-3 text-center text-primary font-semibold hidden sm:table-cell">
                          {student.videoTopicsCompleted}
                        </td>
                        <td className="px-4 py-3 text-center text-primary font-semibold hidden md:table-cell">
                          {student.currentActiveLevel}
                        </td>
                        <td className="px-4 py-3 text-center text-muted-foreground hidden lg:table-cell">
                          {student.lastSessionScore || '-'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {student.finalTestResult ? (
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                student.finalTestResult >= 75
                                  ? 'bg-primary/20 text-primary'
                                  : 'bg-accent/20 text-accent'
                              }`}
                            >
                              {student.finalTestResult}
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-xs">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center text-muted-foreground text-xs hidden sm:table-cell">
                          {new Date(student.joinedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Table footer stats */}
          {allStudents.length > 0 && (
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-secondary/10 rounded-lg">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Total Registered</p>
                <p className="text-2xl font-bold text-foreground">{allStudents.length}</p>
              </div>

              <div className="p-4 bg-secondary/10 rounded-lg">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Learning Active</p>
                <p className="text-2xl font-bold text-primary">
                  {allStudents.filter((s) => s.videoTopicsCompleted > 0).length}
                </p>
              </div>

              <div className="p-4 bg-secondary/10 rounded-lg">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Tests Completed</p>
                <p className="text-2xl font-bold text-accent">
                  {allStudents.filter((s) => s.finalTestResult !== null).length}
                </p>
              </div>

              <div className="p-4 bg-secondary/10 rounded-lg">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Passed</p>
                <p className="text-2xl font-bold text-primary">
                  {allStudents.filter((s) => s.finalTestResult && s.finalTestResult >= 75).length}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Confirmation modal */}
      {showConfirmReset && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="cyber-card max-w-md w-full">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-accent" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground text-center mb-4 uppercase tracking-wider">
              Confirm Hard Reset
            </h2>

            <p className="text-muted-foreground text-center mb-6">
              This action will permanently delete all student data, including test scores and progress. This cannot be undone.
            </p>

            <div className="p-4 bg-accent/10 border border-accent rounded-lg mb-6">
              <p className="text-sm text-foreground font-semibold">
                <span className="text-accent">⚠</span> All data will be lost
              </p>
              <p className="text-xs text-muted-foreground mt-2">{allStudents.length} student record(s) will be deleted</p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setShowConfirmReset(false)}
                variant="outline"
                className="flex-1 border-primary text-primary hover:bg-primary/10"
              >
                Cancel
              </Button>

              <Button
                onClick={handleHardReset}
                className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Confirm Reset
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
